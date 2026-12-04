export function AdminTable({ columns, rows, empty }) {
  if (!rows.length) return <p className="admin-empty">{empty}</p>;

  return (
    <table className="admin-table" role="table">
      <thead role="rowgroup"><tr role="row">{columns.map((title) => <th role="columnheader" key={title} scope="col">{title}</th>)}</tr></thead>
      <tbody role="rowgroup">{rows.map(({ key, cells }) => (
        <tr role="row" key={key}>{cells.map((content, index) => (
          <td role="cell" key={columns[index]}>
            {index > 0 && <span className="admin-table__mobile-label" aria-hidden="true">{columns[index]}</span>}
            {content}
          </td>
        ))}</tr>
      ))}</tbody>
    </table>
  );
}
